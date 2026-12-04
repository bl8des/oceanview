#include "UsersTableCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <string>

void UsersTableCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();

    auto json = req->getJsonObject();
    std::string limit = json ? (*json)["limit"].asString() : "20";
    std::string offset = json ? (*json)["offset"].asString() : "0";

    postgres->execSqlAsync(
        "SELECT u.u_id, u.job_position, u.u_name, c.login, u.tel, u.addr, u.email "
        "FROM users u "
        "LEFT JOIN confidential c ON c.c_id = u.c_id "
        "ORDER BY u.u_id LIMIT $1::bigint OFFSET $2::bigint",
        [callback](const drogon::orm::Result& result) {
            Json::Value resp;
            Json::Value rows(Json::arrayValue);
            Json::Value cols(Json::arrayValue);

            if (result.size() > 0) {
                for (auto col : result[0]) cols.append(col.name());
            }

            for (auto row : result) {
                Json::Value item(Json::objectValue);
                for (auto col : row) {
                    item[col.name()] = col.isNull()
                        ? Json::Value(Json::nullValue)
                        : Json::Value(col.as<std::string>());
                }
                rows.append(item);
            }

            resp["rows"] = rows;
            resp["columns"] = cols;

            auto httpResp = HttpResponse::newHttpJsonResponse(resp);
            httpResp->setStatusCode(k200OK);
            callback(httpResp);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "UsersTableCtrl DB error: " << e.base().what() << std::endl;
            Json::Value err;
            err["error"] = e.base().what();
            auto httpResp = HttpResponse::newHttpJsonResponse(err);
            httpResp->setStatusCode(k500InternalServerError);
            callback(httpResp);
        },
        limit, offset);
}