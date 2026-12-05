#include "DeleteMeasurementCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <string>
#include <stdexcept>

void DeleteMeasurementCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json || !json->isMember("p_id")) {
        Json::Value err; err["error"] = "p_id is required";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    const Json::Value& v = (*json)["p_id"];
    long long p_id = 0;
    try {
        if (v.isIntegral())    p_id = v.asInt64();
        else if (v.isString()) p_id = std::stoll(v.asString());
        else throw std::invalid_argument("bad p_id");
    }
    catch (...) {
        Json::Value err; err["error"] = "p_id must be an integer";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    postgres->execSqlAsync(
        "DELETE FROM pollution WHERE p_id = $1 RETURNING p_id",
        [callback](const drogon::orm::Result& r) {
            if (r.empty()) {
                Json::Value err; err["error"] = "not found";
                auto http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k404NotFound);
                return callback(http);
            }
            Json::Value resp;
            resp["ok"] = true;
            resp["p_id"] = (Json::Int64)r[0]["p_id"].as<long long>();
            auto http = HttpResponse::newHttpJsonResponse(resp);
            http->setStatusCode(k200OK);
            callback(http);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "DeleteMeasurement DB error: " << e.base().what() << std::endl;
            Json::Value err; err["error"] = e.base().what();
            auto http = HttpResponse::newHttpJsonResponse(err);
            http->setStatusCode(k400BadRequest);
            callback(http);
        },
        p_id
    );
}