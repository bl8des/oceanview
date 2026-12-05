#include "DeleteUserCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <string>
#include <stdexcept>

void DeleteUserCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json || !json->isMember("u_id")) {
        Json::Value err; err["error"] = "u_id is required";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    const Json::Value& v = (*json)["u_id"];
    long long u_id = 0;
    try {
        if (v.isIntegral())    u_id = v.asInt64();
        else if (v.isString()) u_id = std::stoll(v.asString());
        else throw std::invalid_argument("bad u_id");
    }
    catch (...) {
        Json::Value err; err["error"] = "u_id must be an integer";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    // общий помощник для ответа с ошибкой
    auto sendErr = [callback](const std::string& msg, HttpStatusCode code) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(code);
        callback(http);
    };

    // 1. запрет удаления самого себя
    auto selfId = req->session()->getOptional<long long>("u_id");
    if (!selfId.has_value()) {
        return sendErr("Сессия устарела, войдите заново", k403Forbidden);
    }
    if (*selfId == u_id) {
        return sendErr("Нельзя удалить собственную учётную запись", k403Forbidden);
    }

    // 2. проверка: пользователь существует и не последний админ
    postgres->execSqlAsync(
        "SELECT job_position, "
        "       (SELECT count(*) FROM users WHERE job_position = 'admin') AS admins "
        "FROM users WHERE u_id = $1",
        [postgres, callback, sendErr, u_id](const drogon::orm::Result& chk) {
            if (chk.empty()) return sendErr("not found", k404NotFound);

            const bool isAdmin = chk[0]["job_position"].as<std::string>() == "admin";
            const long long admins = chk[0]["admins"].as<long long>();
            if (isAdmin && admins <= 1)
                return sendErr("Нельзя удалить последнего администратора", k409Conflict);

            // 3. атомарное удаление: сессии -> пользователь -> учётные данные
            postgres->execSqlAsync(
                "WITH del_sessions AS ("
                "    DELETE FROM sessions WHERE u_id = $1"
                "), del_user AS ("
                "    DELETE FROM users WHERE u_id = $1 RETURNING u_id, c_id"
                "), del_conf AS ("
                "    DELETE FROM confidential "
                "    WHERE c_id IN (SELECT c_id FROM del_user WHERE c_id IS NOT NULL)"
                ") "
                "SELECT u_id FROM del_user",
                [callback, sendErr](const drogon::orm::Result& r) {
                    if (r.empty()) return sendErr("not found", k404NotFound);
                    Json::Value resp;
                    resp["ok"] = true;
                    resp["u_id"] = (Json::Int64)r[0]["u_id"].as<long long>();
                    auto http = HttpResponse::newHttpJsonResponse(resp);
                    http->setStatusCode(k200OK);
                    callback(http);
                },
                [sendErr](const drogon::orm::DrogonDbException& e) {
                    std::cerr << "DeleteUser DB error: " << e.base().what() << std::endl;
                    sendErr(e.base().what(), k400BadRequest);
                },
                u_id);
        },
        [sendErr](const drogon::orm::DrogonDbException& e) {
            std::cerr << "DeleteUser check error: " << e.base().what() << std::endl;
            sendErr(e.base().what(), k400BadRequest);
        },
        u_id);
}