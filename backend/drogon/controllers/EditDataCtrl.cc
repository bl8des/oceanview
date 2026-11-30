#include "EditDataCtrl.h"
#include <iostream>

void EditDataCtrl::asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback)
{
    const std::shared_ptr<Json::Value> json = req->getJsonObject();
    auto sessionid = req->getSession()->sessionId();

    std::cout << "JSESSIONID " << sessionid << std::endl;
    std::cout << "PATH /api/edit" << std::endl;
    std::cout << "VALUE, TYPE" << std::endl;
    std::cout << (*json)["value"] << std::endl;
    std::cout << (*json)["editType"] << std::endl;

    // найти данные с помощью JSESSIONID в sessions, далее изменить данные в users и confidential.

    // 1. найти данные с помощью JSESSIONID в sessions
    // получение u_id
    postgres->execSqlAsync("SELECT u_id FROM sessions WHERE jsessionid = $1",
        [this, json] (const drogon::orm::Result& result) {
            if (!result.empty()) {
                auto u_id = std::make_shared<std::string>();
                *u_id = result[0]["u_id"].as<std::string>();
                std::cout << result[0]["u_id"].as<std::string>() << std::endl;

                // получение c_id (если надо менять login)
                if ((*json)["editType"] == "login") {
                    this->postgres->execSqlAsync("SELECT c_id from users WHERE u_id = $1",
                        [this, json](const drogon::orm::Result& result) {
                            auto c_id = std::make_shared<std::string>();
                            *c_id = result[0]["c_id"].as<std::string>();
                            std::cout << result[0]["c_id"].as<std::string>();

                            // обновление confidential
                            this->postgres->execSqlAsync("UPDATE confidential SET login = $1 WHERE c_id = $2",
                                [](const drogon::orm::Result& result) {
                                    std::cout << "UPDATE confidential OK" << std::endl;
                                },
                                [](const drogon::orm::DrogonDbException& e) {
                                    std::cout << e.base().what() << std::endl;
                                }, (*json)["value"].asString(), *c_id);
                        },
                        [](const drogon::orm::DrogonDbException& e) {
                            std::cout << e.base().what() << std::endl;
                        },
                        *u_id);
                }
                // иначе поменять данные в users
                else {
                    // обновление users
                    std::string editType = (*json)["editType"].asString();
                    this->postgres->execSqlAsync("UPDATE users SET " + editType + " = $1 WHERE u_id = $2",
                        [editType](const drogon::orm::Result& result) {
                            std::cout << "UPDATE users SET " + editType + " = $1 WHERE u_id = $2" << std::endl;
                            std::cout << "UPDATE users OK" << std::endl;
                        },
                        [](const drogon::orm::DrogonDbException& e) {
                            std::cout << e.base().what() << std::endl;
                        }, (*json)["value"].asString(), *u_id);
                }
            }
            else {
                std::cout << "Result is empty" << std::endl;
            }
        },
        [](const drogon::orm::DrogonDbException& e) {
            std::cout << e.base().what();
        },
        sessionid);

    Json::Value resp_json;
    auto resp = HttpResponse::newHttpJsonResponse(resp_json);
    resp->setStatusCode(k200OK);
    callback(resp);
}
