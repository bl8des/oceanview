#include "MembersCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <string>

static long long toLL(const Json::Value& v, long long def) {
    try {
        if (v.isIntegral()) return v.asInt64();
        if (v.isString())   return std::stoll(v.asString());
    }
    catch (...) {}
    return def;
}

void MembersCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto db = drogon::app().getDbClient();

    auto sendErr = [callback](const std::string& msg) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(k500InternalServerError);
        callback(http);
        };
    auto onDbErr = [sendErr](const drogon::orm::DrogonDbException& e) {
        std::cerr << "Members DB error: " << e.base().what() << std::endl;
        sendErr("Ошибка базы данных");
        };

    // ---------- общее количество ----------
    if (req->path() == "/api/members/count") {
        db->execSqlAsync(
            "SELECT count(*) AS total FROM users",
            [callback](const drogon::orm::Result& r) {
                Json::Value resp;
                resp["total"] = (Json::Int64)r[0]["total"].as<long long>();
                callback(HttpResponse::newHttpJsonResponse(resp));
            },
            onDbErr);
        return;
    }

    // ---------- список ----------
    auto json = req->getJsonObject();
    long long limit = json ? toLL((*json)["limit"], 20) : 20;
    long long offset = json ? toLL((*json)["offset"], 0) : 0;
    if (limit < 1 || limit > 100) limit = 20;
    if (offset < 0) offset = 0;

    db->execSqlAsync(
        "SELECT u.u_id, "
        "       COALESCE(NULLIF(u.u_name, ''), c.login, '—') AS u_name, "
        "       COALESCE(c.login, '') AS login, "
        "       u.job_position "
        "FROM users u LEFT JOIN confidential c ON c.c_id = u.c_id "
        "ORDER BY u.u_id "
        "LIMIT $1 OFFSET $2",
        [callback](const drogon::orm::Result& r) {
            const char* cols[] = { "u_id", "u_name", "login", "job_position" };
            Json::Value resp;
            resp["columns"] = Json::Value(Json::arrayValue);
            for (auto c : cols) resp["columns"].append(c);
            resp["rows"] = Json::Value(Json::arrayValue);
            for (const auto& row : r) {
                Json::Value o;
                for (auto c : cols) o[c] = row[c].as<std::string>();
                resp["rows"].append(o);
            }
            callback(HttpResponse::newHttpJsonResponse(resp));
        },
        onDbErr, limit, offset);
}