#include "TableCtrl.h"
#include <iostream>

void TableCtrl::asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback)
{
    const std::shared_ptr<Json::Value> json = req->getJsonObject();

    postgres->execSqlAsync("SELECT * FROM lakes LIMIT $1 OFFSET $2",
        [callback](const drogon::orm::Result& result) {
            Json::Value resp_json{};
            
            std::cout << "TABLE GET" << std::endl;
            for (auto row : result) {
                for (auto col : row) {
                    std::cout << col.as<std::string>() << std::endl;

                    resp_json.append(Json::Value(col.as<std::string>()));
                }
            }

            auto resp = HttpResponse::newHttpJsonResponse(resp_json);
            resp->setStatusCode(k200OK);
            callback(resp);
        },
        [](const drogon::orm::DrogonDbException& e) {
            std::cout << e.base().what() << std::endl;
        }, (*json)["limit"].asString(), (*json)["offset"].asString());
}
