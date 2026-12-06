#include "ChangePasswordCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <string>
#include "bcrypt.h"

void ChangePasswordCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto sendErr = [callback](const std::string& msg, HttpStatusCode code) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(code);
        callback(http);
        };

    auto me = req->session()->getOptional<long long>("u_id");
    if (!me.has_value())
        return sendErr("Сессия устарела, войдите заново", k401Unauthorized);

    auto json = req->getJsonObject();
    if (!json || !json->isMember("oldPassword") || !json->isMember("newPassword"))
        return sendErr("Не указаны пароли", k400BadRequest);

    const std::string oldPass = (*json)["oldPassword"].asString();
    const std::string newPass = (*json)["newPassword"].asString();

    if (newPass.size() < 6)
        return sendErr("Минимум 6 символов", k400BadRequest);
    if (newPass.size() > 72)   // ограничение bcrypt
        return sendErr("Слишком длинный пароль", k400BadRequest);

    auto db = drogon::app().getDbClient();

    db->execSqlAsync(
        "SELECT c.c_id, c.password_hash FROM users u "
        "JOIN confidential c ON c.c_id = u.c_id WHERE u.u_id = $1",
        [db, callback, sendErr, oldPass, newPass](const drogon::orm::Result& r) {
            if (r.empty())
                return sendErr("Учётная запись не найдена", k404NotFound);

            const long long c_id = r[0]["c_id"].as<long long>();
            const std::string hash = r[0]["password_hash"].as<std::string>();

            if (!bcrypt::validatePassword(oldPass, hash))
                return sendErr("Неверный текущий пароль", k403Forbidden);

            db->execSqlAsync(
                "UPDATE confidential SET password_hash = $2 WHERE c_id = $1",
                [callback](const drogon::orm::Result&) {
                    Json::Value resp; resp["ok"] = true;
                    callback(HttpResponse::newHttpJsonResponse(resp));
                },
                [sendErr](const drogon::orm::DrogonDbException& e) {
                    std::cerr << "ChangePassword update error: " << e.base().what() << std::endl;
                    sendErr("Не удалось сменить пароль", k500InternalServerError);
                },
                c_id, bcrypt::generateHash(newPass));
        },
        [sendErr](const drogon::orm::DrogonDbException& e) {
            std::cerr << "ChangePassword select error: " << e.base().what() << std::endl;
            sendErr("Ошибка базы данных", k500InternalServerError);
        },
        *me);
}