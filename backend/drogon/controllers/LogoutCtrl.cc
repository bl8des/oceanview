#include "LogoutCtrl.h"
#include <iostream>
#include <drogon/orm/DbClient.h>

void removeSession(std::string jsessionid, drogon::orm::DbClientPtr db);

void LogoutCtrl::asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto session = req->session();
    auto LoggedIn = req->session()->getOptional<bool>("loggedIn").value_or(false);
    if (LoggedIn) {
        // удаление сессии
        drogon::app().getDbClient()->execSqlAsync("DELETE FROM sessions WHERE jsessionid = $1",
            [](const drogon::orm::Result& result) {
                // ничего не делать
            },
            [](const drogon::orm::DrogonDbException& e) {
                std::cerr << "error:" << e.base().what() << std::endl;
            },
            req->session()->sessionId());

        req->session()->clear();
        Json::Value resp_json;
        resp_json["may_logout"] = true;
        auto resp = HttpResponse::newHttpJsonResponse(resp_json);
        resp->setStatusCode(k200OK);
        callback(resp);
    }
    else {
        Json::Value resp_json;
        resp_json["may_logout"] = false;
        auto resp = HttpResponse::newHttpJsonResponse(resp_json);
        resp->setStatusCode(k401Unauthorized);
        callback(resp);
    }
}