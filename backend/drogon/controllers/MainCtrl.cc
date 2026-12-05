#include "MainCtrl.h"
#include <iostream>
#include "bcrypt.h"
#include <drogon/orm/DbClient.h>

void MainCtrl::asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void (const HttpResponsePtr &)> &&callback)
{
    void insertSession(std::string jsessionid, std::string c_id);
    // write your application logic here
    std::cout << "DROGON methodString=[" << req->methodString()
        << "] path=[" << req->path() << "]"
        << " isGet=" << (req->method() == Get) << std::endl;
    if (req->method() == drogon::Get) {
        std::cout << "DROGON GET" << '\n';
        auto LoggedIn = req->session()->getOptional<bool>("loggedIn").value_or(false);
        if (LoggedIn) {
            Json::Value resp_json;
            resp_json["auth"] = true;
            auto resp = HttpResponse::newHttpJsonResponse(resp_json);
            resp->setStatusCode(k200OK);
            callback(resp);
        }
        else {
            Json::Value resp_json;
            resp_json["auth"] = false;
            auto resp = HttpResponse::newHttpJsonResponse(resp_json);
            resp->setStatusCode(k401Unauthorized);
            callback(resp);
        }
        return;
    }
    const std::shared_ptr<Json::Value> json = req->getJsonObject();
    auto names = json->getMemberNames();
    for (const auto& key : names) {
            //std::cout << "Key: " << key << std::endl;
       // if (key == "logout") {
       //     return;
       // }
    }
    auto pg = this->postgres;
    if (pg) {
        std::cout << "db connected";
    }

    postgres->execSqlAsync("select * from confidential where login=$1",
        [pg, req, json, callback](const drogon::orm::Result& result) {
            std::cout << result.empty() << std::endl;
            std::cout << result.size() << " rows selected!" << std::endl;
            if (!(result.empty()) && bcrypt::validatePassword((*json)["password"].asString(), result[0]["password_hash"].as<std::string>())) {
                auto resp_json = std::make_shared<Json::Value>();
                (*resp_json)["login"] = result[0]["login"].as<std::string>();
                (*resp_json)["auth"] = true;
                req->session()->insert("loggedIn", true);

                // записывание сессии в БД
                std::string jsessionid = req->session()->sessionId();
                std::cout << "JSESSIONID" << '\n';
                std::cout << jsessionid << '\n';

                std::cout << "c_id" << '\n';
                std::cout << result[0]["c_id"].as<std::string>() << '\n';

                pg->execSqlAsync("SELECT u_id, job_position, u_name, addr, email FROM users WHERE c_id = $1",
                    [pg, req, resp_json, json, jsessionid, callback](const drogon::orm::Result& result) {
                        (*resp_json)["job_position"] = result[0]["job_position"].as<std::string>();
                        (*resp_json)["name"] = result[0]["u_name"].as<std::string>();
                        (*resp_json)["address"] = result[0]["addr"].as<std::string>();
                        (*resp_json)["email"] = result[0]["email"].as<std::string>();

                        std::string uid = result[0]["u_id"].as<std::string>();
                        req->session()->insert("u_id", result[0]["u_id"].as<long long>());
                        std::cout << "u_id" << '\n';
                        std::cout << uid << '\n';

                        pg->execSqlAsync("INSERT INTO sessions VALUES(DEFAULT, $1, $2)",
                            [resp_json, callback](const drogon::orm::Result& result) {
                                auto resp = HttpResponse::newHttpJsonResponse((*resp_json));
                                resp->setStatusCode(k200OK);
                                std::cout << (*resp_json).toStyledString() << std::endl;
                                callback(resp);
                            },
                            [](const drogon::orm::DrogonDbException& e) {
                                std::cerr << "error:" << e.base().what() << std::endl;
                            },
                            jsessionid, uid);
                    },
                    [](const drogon::orm::DrogonDbException& e) {
                        std::cerr << "error:" << e.base().what() << std::endl;
                    },
                    result[0]["c_id"].as<std::string>());
            }
            else {
                std::cout << (*json)["password"].asString() << '\n';
                std::cout << bcrypt::generateHash((*json)["password"].asString()) << '\n';
                std::cout << result[0]["password_hash"].as<std::string>() << '\n';
                std::cout << bcrypt::validatePassword((*json)["password"].asString(), result[0]["password_hash"].as<std::string>()) << '\n';
                Json::Value resp_json;
                resp_json["auth"] = false;
                auto resp = HttpResponse::newHttpJsonResponse(resp_json);
                resp->setStatusCode(k401Unauthorized);
                std::cout << resp_json.toStyledString() << std::endl;
                callback(resp);
            }
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "error:" << e.base().what() << std::endl;
            auto resp = HttpResponse::newHttpJsonResponse(Json::Value());
            resp->setStatusCode(k500InternalServerError);
            callback(resp);
        },
        (*json)["login"].asString());
}