#include "EditLakeCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <optional>

void EditLakeCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json || !(*json).isMember("l_id")) {
        Json::Value err; err["error"] = "l_id is required";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest); return callback(r);
    }

    long long l_id = (*json)["l_id"].asInt64();
    std::string l_name = (*json)["l_name"].asString();
    if (l_name.empty()) {
        Json::Value err; err["error"] = "l_name is required";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest); return callback(r);
    }

    auto asSqlNull = [](const Json::Value& v) -> std::optional<double> {
        if (v.isNull()) return std::nullopt;
        if (v.isString() && v.asString().empty()) return std::nullopt;
        if (v.isNumeric()) return v.asDouble();
        if (v.isString()) { try { return std::stod(v.asString()); } catch (...) {} }
        return std::nullopt;
        };
    auto optToString = [](const std::optional<double>& v) -> std::string {
        return v.has_value() ? std::to_string(*v) : "";
        };

    postgres->execSqlAsync(
        "UPDATE lake SET "
        "  l_name = $2, "
        "  area         = NULLIF($3::text,'')::real, "
        "  height       = NULLIF($4::text,'')::real, "
        "  water_volume = NULLIF($5::text,'')::real, "
        "  latitude     = NULLIF($6::text,'')::real, "
        "  longitude    = NULLIF($7::text,'')::real "
        "WHERE l_id = $1 "
        "RETURNING l_id",
        [callback](const drogon::orm::Result& r) {
            if (r.empty()) {
                Json::Value err; err["error"] = "not found";
                auto http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k404NotFound); return callback(http);
            }
            Json::Value resp;
            resp["ok"] = true;
            resp["l_id"] = (Json::Int64)r[0]["l_id"].as<long long>();
            auto http = HttpResponse::newHttpJsonResponse(resp);
            http->setStatusCode(k200OK);
            callback(http);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "EditLake DB error: " << e.base().what() << std::endl;
            Json::Value err; err["error"] = e.base().what();
            auto http = HttpResponse::newHttpJsonResponse(err);
            http->setStatusCode(k400BadRequest);
            callback(http);
        },
        l_id, l_name,
        optToString(asSqlNull((*json)["area"])),
        optToString(asSqlNull((*json)["height"])),
        optToString(asSqlNull((*json)["water_volume"])),
        optToString(asSqlNull((*json)["latitude"])),
        optToString(asSqlNull((*json)["longitude"]))
    );
}