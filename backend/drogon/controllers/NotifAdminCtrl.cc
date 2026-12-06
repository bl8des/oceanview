#include "NotifAdminCtrl.h"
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

void NotifAdminCtrl::asyncHandleHttpRequest(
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

    auto db = drogon::app().getDbClient();
    auto json = req->getJsonObject();
    const std::string path = req->path();

    auto onDbErr = [sendErr](const drogon::orm::DrogonDbException& e) {
        std::cerr << "NotifAdmin DB error: " << e.base().what() << std::endl;
        sendErr("Ошибка базы данных", k500InternalServerError);
        };

    // ---------- список ----------
    if (path == "/api/table/notifications") {
        long long limit = json ? toLL((*json)["limit"], 20) : 20;
        long long offset = json ? toLL((*json)["offset"], 0) : 0;

        db->execSqlAsync(
            "SELECT n.n_id, n.u_id, u.u_name, c.login, "
            "       to_char(n.created_at, 'DD.MM.YYYY HH24:MI') AS created_at, "
            "       n.from_role, n.to_role "
            "FROM notifications n "
            "LEFT JOIN users u ON u.u_id = n.u_id "
            "LEFT JOIN confidential c ON c.c_id = u.c_id "
            "WHERE EXISTS(SELECT 1 FROM users c WHERE c.u_id = $3 AND("
            "                c.job_position = 'admin' OR "
            "                (c.job_position = 'moderator' AND n.to_role <> 'admin'))) "
            "ORDER BY n.created_at "
            "LIMIT $1 OFFSET $2",
            [callback](const drogon::orm::Result& r) {
                const char* cols[] = { "n_id","u_id","u_name","login",
                                      "created_at","from_role","to_role" };
        Json::Value resp;
        resp["columns"] = Json::Value(Json::arrayValue);
        for (auto c : cols) resp["columns"].append(c);
        resp["rows"] = Json::Value(Json::arrayValue);
        for (const auto& row : r) {
            Json::Value o;
            for (auto c : cols)
                o[c] = row[c].isNull() ? "" : row[c].as<std::string>();
            resp["rows"].append(o);
        }
        callback(HttpResponse::newHttpJsonResponse(resp));
            },
            onDbErr, limit, offset, *me);
        return;
    }

    // ---------- принять / отклонить ----------
    if (!json || !json->isMember("n_id"))
        return sendErr("n_id is required", k400BadRequest);
    long long n_id = toLL((*json)["n_id"], -1);
    if (n_id < 0) return sendErr("n_id must be an integer", k400BadRequest);

    auto onOk = [callback, sendErr](const drogon::orm::Result& r) {
        if (r.empty())
            return sendErr("Заявка не найдена или нет прав", k404NotFound);
        Json::Value resp; resp["ok"] = true;
        callback(HttpResponse::newHttpJsonResponse(resp));
        };

    const std::string isMod =
        "EXISTS (SELECT 1 FROM users c WHERE c.u_id = $2 AND ("
        "        c.job_position = 'admin' OR "
        "        (c.job_position = 'moderator' AND notifications.to_role <> 'admin')))";

    if (path == "/api/notifications/accept") {
        // удаляем заявку и в той же команде выдаём роль
        db->execSqlAsync(
            "WITH n AS ("
            "    DELETE FROM notifications "
            "    WHERE n_id = $1 AND " + isMod +
            "    RETURNING u_id, to_role"
            "), upd AS ("
            "    UPDATE users SET job_position = n.to_role "
            "    FROM n WHERE users.u_id = n.u_id "
            "    RETURNING users.u_id"
            ") SELECT u_id FROM upd",
            onOk, onDbErr, n_id, *me);
    }
    else {
        db->execSqlAsync(
            "DELETE FROM notifications "
            "WHERE n_id = $1 AND " + isMod + " RETURNING n_id",
            onOk, onDbErr, n_id, *me);
    }
}