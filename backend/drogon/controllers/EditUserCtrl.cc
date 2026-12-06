#include "EditUserCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <optional>
#include <string>
#include "bcrypt.h"

void EditUserCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    auto sendErr = [callback](const std::string& msg, HttpStatusCode code) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(code);
        callback(http);
    };

    if (!json || !(*json).isMember("u_id"))
        return sendErr("u_id обязателен", k400BadRequest);

    const long long u_id = (*json)["u_id"].asInt64();
    const std::string role = (*json)["job_position"].asString();
    const std::string login = (*json).isMember("login") ? (*json)["login"].asString() : "";
    const std::string password = (*json).isMember("password") ? (*json)["password"].asString() : "";

    static const char* kAllowedRoles[] = { "admin", "moderator", "researcher", "observer", "norole" };
    bool roleOk = false;
    for (auto r : kAllowedRoles) if (role == r) { roleOk = true; break; }
    if (!roleOk)
        return sendErr("Недопустимая роль", k400BadRequest);

    const std::string hash = password.empty() ? "" : bcrypt::generateHash(password);
    const bool needLogin = !login.empty();
    const bool needPassword = !password.empty();

    auto strOrNull = [](const Json::Value& v) -> std::optional<std::string> {
        if (v.isNull()) return std::nullopt;
        auto s = v.asString();
        return s.empty() ? std::nullopt : std::optional<std::string>(s);
    };
    std::optional<std::string> u_name = strOrNull((*json)["u_name"]);
    std::optional<std::string> tel = strOrNull((*json)["tel"]);
    std::optional<std::string> addr = strOrNull((*json)["addr"]);
    std::optional<std::string> email = strOrNull((*json)["email"]);

    // --- само обновление (как было) ---
    auto doUpdate = [=]() {
        auto trans = postgres->newTransaction();

        trans->execSqlAsync(
            "UPDATE users SET "
            "  job_position = $2, "
            "  u_name = NULLIF($3,''), "
            "  tel    = NULLIF($4,''), "
            "  addr   = NULLIF($5,''), "
            "  email  = NULLIF($6,'') "
            "WHERE u_id = $1 RETURNING c_id",
            [trans, callback, login, hash, needLogin, needPassword]
            (const drogon::orm::Result& r) mutable {
                if (r.empty()) {
                    trans->rollback();
                    Json::Value err; err["error"] = "Пользователь не найден";
                    auto http = HttpResponse::newHttpJsonResponse(err);
                    http->setStatusCode(k404NotFound); callback(http);
                    return;
                }

                if (!needLogin && !needPassword) {
                    trans.reset();   // автоматический COMMIT
                    Json::Value resp; resp["ok"] = true;
                    auto http = HttpResponse::newHttpJsonResponse(resp);
                    http->setStatusCode(k200OK); callback(http);
                    return;
                }

                if (r[0]["c_id"].isNull()) {
                    trans->rollback();
                    Json::Value err; err["error"] = "У пользователя нет учётной записи";
                    auto http = HttpResponse::newHttpJsonResponse(err);
                    http->setStatusCode(k400BadRequest); callback(http);
                    return;
                }
                const long long c_id = r[0]["c_id"].as<long long>();

                auto onOk = [trans, callback](const drogon::orm::Result&) mutable {
                    trans.reset();   // автоматический COMMIT
                    Json::Value resp; resp["ok"] = true;
                    auto http = HttpResponse::newHttpJsonResponse(resp);
                    http->setStatusCode(k200OK); callback(http);
                };

                auto onErr = [trans, callback](const drogon::orm::DrogonDbException& e) mutable {
                    std::cerr << "EditUser confidential error: " << e.base().what() << std::endl;
                    trans->rollback();
                    Json::Value err; err["error"] = e.base().what();
                    auto http = HttpResponse::newHttpJsonResponse(err);
                    http->setStatusCode(k400BadRequest); callback(http);
                };

                if (needLogin && needPassword) {
                    trans->execSqlAsync(
                        "UPDATE confidential SET login = $2, password_hash = $3 WHERE c_id = $1",
                        onOk, onErr, c_id, login, hash);
                }
                else if (needLogin) {
                    trans->execSqlAsync(
                        "UPDATE confidential SET login = $2 WHERE c_id = $1",
                        onOk, onErr, c_id, login);
                }
                else {
                    trans->execSqlAsync(
                        "UPDATE confidential SET password_hash = $2 WHERE c_id = $1",
                        onOk, onErr, c_id, hash);
                }
            },
            [trans, callback](const drogon::orm::DrogonDbException& e) mutable {
                std::cerr << "EditUser users UPDATE error: " << e.base().what() << std::endl;
                trans->rollback();
                Json::Value err; err["error"] = e.base().what();
                auto http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k400BadRequest); callback(http);
            },
            u_id, role,
            u_name.value_or(""),
            tel.value_or(""),
            addr.value_or(""),
            email.value_or(""));
    };

    // --- проверка прав: роль вызывающего берём из БД по u_id из сессии ---
    auto me = req->session()->getOptional<long long>("u_id");
    if (!me.has_value())
        return sendErr("Сессия устарела, войдите заново", k403Forbidden);

    postgres->execSqlAsync(
        "SELECT (SELECT job_position FROM users WHERE u_id = $1) AS caller_role, "
        "       (SELECT job_position FROM users WHERE u_id = $2) AS target_role",
        [doUpdate, sendErr, role](const drogon::orm::Result& r) {
            if (r[0]["target_role"].isNull())
                return sendErr("Пользователь не найден", k404NotFound);
            if (r[0]["caller_role"].isNull())
                return sendErr("Нет прав", k403Forbidden);

            const std::string callerRole = r[0]["caller_role"].as<std::string>();
            const std::string targetRole = r[0]["target_role"].as<std::string>();

            if (callerRole == "admin")
                return doUpdate();

            if (callerRole == "moderator") {
                if (targetRole == "admin" || targetRole == "moderator")
                    return sendErr("Модератор не может редактировать администраторов и модераторов", k403Forbidden);
                const bool roleAllowed =
                    role == "observer" || role == "researcher" || role == targetRole;
                if (!roleAllowed)
                    return sendErr("Модератор может назначать только роли «Наблюдатель» и «Исследователь»", k403Forbidden);
                return doUpdate();
            }

            return sendErr("Нет прав", k403Forbidden);
        },
        [sendErr](const drogon::orm::DrogonDbException& e) {
            std::cerr << "EditUser check error: " << e.base().what() << std::endl;
            sendErr("Ошибка базы данных", k500InternalServerError);
        },
        *me, u_id);
}