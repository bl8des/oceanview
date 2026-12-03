#include "AddLakeCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <optional>
#include <string>

void AddLakeCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json) {
        Json::Value err;
        err["error"] = "empty body";
        auto resp = HttpResponse::newHttpJsonResponse(err);
        resp->setStatusCode(k400BadRequest);
        return callback(resp);
    }

    if (!(*json).isMember("l_name") || (*json)["l_name"].asString().empty()) {
        Json::Value err;
        err["error"] = "l_name is required";
        auto resp = HttpResponse::newHttpJsonResponse(err);
        resp->setStatusCode(k400BadRequest);
        return callback(resp);
    }

    auto asSqlNull = [](const Json::Value& v) -> std::optional<double> {
        if (v.isNull()) return std::nullopt;
        if (v.isString() && v.asString().empty()) return std::nullopt;
        if (v.isNumeric()) return v.asDouble();
        if (v.isString()) {
            try { return std::stod(v.asString()); }
            catch (...) { return std::nullopt; }
        }
        return std::nullopt;
        };

    std::optional<double> area = asSqlNull((*json)["area"]);
    std::optional<double> height = asSqlNull((*json)["height"]);
    std::optional<double> water_volume = asSqlNull((*json)["water_volume"]);
    std::optional<double> latitude = asSqlNull((*json)["latitude"]);
    std::optional<double> longitude = asSqlNull((*json)["longitude"]);

    std::optional<long long> p_id;
    if ((*json).isMember("p_id") && !(*json)["p_id"].isNull()) {
        if ((*json)["p_id"].isNumeric())
            p_id = (*json)["p_id"].asInt64();
        else if ((*json)["p_id"].isString() && !(*json)["p_id"].asString().empty())
            p_id = std::stoll((*json)["p_id"].asString());
    }

    std::string l_name = (*json)["l_name"].asString();

    auto optToString = [](const std::optional<double>& v) -> std::string {
        return v.has_value() ? std::to_string(*v) : "";
        };
    std::string p_id_s = p_id.has_value() ? std::to_string(*p_id) : "";

    postgres->execSqlAsync(
        "INSERT INTO lake (l_name, area, height, water_volume, latitude, longitude, p_id) "
        "VALUES ($1, "
        "        NULLIF($2::text,'')::real, "
        "        NULLIF($3::text,'')::real, "
        "        NULLIF($4::text,'')::real, "
        "        NULLIF($5::text,'')::real, "
        "        NULLIF($6::text,'')::real, "
        "        NULLIF($7::text,'')::bigint) "
        "RETURNING l_id",
        [callback](const drogon::orm::Result& r) {
            Json::Value resp;
            resp["l_id"] = (Json::Int64)r[0]["l_id"].as<long long>();
            resp["ok"] = true;
            auto httpResp = HttpResponse::newHttpJsonResponse(resp);
            httpResp->setStatusCode(k201Created);
            callback(httpResp);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "AddLake DB error: " << e.base().what() << std::endl;
            Json::Value err;
            err["error"] = e.base().what();
            auto httpResp = HttpResponse::newHttpJsonResponse(err);
            httpResp->setStatusCode(k400BadRequest);
            callback(httpResp);
        },
        l_name,
        optToString(area),
        optToString(height),
        optToString(water_volume),
        optToString(latitude),
        optToString(longitude),
        p_id_s);
}