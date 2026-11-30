#include "RegisterCtrl.h"
#include <iostream>
#include <drogon/orm/DbClient.h>
#include "bcrypt.h"

void RegisterCtrl::asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback)
{
	const std::shared_ptr<Json::Value> json = req->getJsonObject();

    std::string sql{
        "WITH inserted_confidential AS ("
        "INSERT INTO confidential (c_id, login, password_hash) VALUES"
        "(DEFAULT, $1, $2) RETURNING c_id AS c_c_id)"
        "INSERT INTO users (job_position, u_name, tel, addr, passport, c_id, email)"
        "SELECT $3, $4, $5, $6, $7, c_c_id, $8 FROM inserted_confidential;"};

    this->postgres->execSqlAsync(sql,
        [callback](const drogon::orm::Result& result) {
            Json::Value resp_json;
            resp_json["isRegistered"] = true;
            auto resp = HttpResponse::newHttpJsonResponse(resp_json);
            resp->setStatusCode(k200OK);
            callback(resp);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            Json::Value resp_json;
            resp_json["isRegistered"] = false;
            auto resp = HttpResponse::newHttpJsonResponse(resp_json);
            resp->setStatusCode(k406NotAcceptable);
            std::cerr << "error:" << e.base().what() << std::endl;
            callback(resp);
        },
        (*json)["loginReg"].asString(), bcrypt::generateHash((*json)["passwordReg"].asString()),
        (*json)["job_position"].asString(), (*json)["username"].asString(),
        (*json)["phone"].asString(), (*json)["address"].asString(),
        (*json)["passport"].asString(), (*json)["email"].asString());
}