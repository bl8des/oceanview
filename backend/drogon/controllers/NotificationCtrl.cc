#include "NotificationCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>

void NotificationCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto sendErr = [callback](const std::string& msg, HttpStatusCode code) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(code);
        callback(http);
        };

    // u_id берём только из сессии, а не из тела запроса
    auto uid = req->session()->getOptional<long long>("u_id");
    if (!uid.has_value())
        return sendErr("Сессия устарела, войдите заново", k401Unauthorized);

    // исходную роль берём из БД; заявку создаём только для observer
    drogon::app().getDbClient()->execSqlAsync(
        "INSERT INTO notifications (u_id, from_role, to_role) "
        "SELECT u_id, job_position, "
        "       CASE job_position WHEN 'observer' THEN 'researcher' ELSE 'admin' END "
        "FROM users "
        "WHERE u_id = $1 AND job_position IN ('observer', 'moderator') "
        "ON CONFLICT (u_id) DO NOTHING "
        "RETURNING n_id",
        [callback, sendErr](const drogon::orm::Result& r) {
            if (r.empty())
                return sendErr("Заявка уже отправлена или повышение недоступно", k409Conflict);
            Json::Value resp;
            resp["ok"] = true;
            resp["n_id"] = (Json::Int64)r[0]["n_id"].as<long long>();
            auto http = HttpResponse::newHttpJsonResponse(resp);
            http->setStatusCode(k201Created);
            callback(http);
        },
        [sendErr](const drogon::orm::DrogonDbException& e) {
            std::cerr << "Notification DB error: " << e.base().what() << std::endl;
            sendErr("Не удалось отправить уведомление", k500InternalServerError);
        },
        *uid);
}