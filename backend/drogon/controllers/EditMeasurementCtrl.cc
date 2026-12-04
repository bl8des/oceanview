// EditMeasurementCtrl.cc
#include "EditMeasurementCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>
#include <optional>

static std::optional<double> optD(const Json::Value& j, const char* k) {
    if (!j.isMember(k) || j[k].isNull()) return std::nullopt;
    if (j[k].isNumeric()) return j[k].asDouble();
    if (j[k].isString() && !j[k].asString().empty()) {
        try { return std::stod(j[k].asString()); }
        catch (...) {}
    }
    return std::nullopt;
}
static std::string d2s(const std::optional<double>& v) {
    return v.has_value() ? std::to_string(*v) : "";
}

void EditMeasurementCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json || !(*json).isMember("p_id")) {
        Json::Value err; err["error"] = "p_id обязателен";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest); return callback(r);
    }

    const long long p_id = (*json)["p_id"].asInt64();

    postgres->execSqlAsync(
        "UPDATE pollution SET "
        "  transparency  = NULLIF($2,'')::real, "
        "  temperature   = NULLIF($3,'')::real, "
        "  other_count   = NULLIF($4,'')::int,  "
        "  toxic_count   = NULLIF($5,'')::int,  "
        "  organic_count = NULLIF($6,'')::int,  "
        "  mineral_count = NULLIF($7,'')::int,  "
        "  ph            = NULLIF($8,'')::real "
        "WHERE p_id = $1 RETURNING p_id",
        [callback](const drogon::orm::Result& r) {
            if (r.empty()) {
                Json::Value err; err["error"] = "Измерение не найдено";
                auto http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k404NotFound); return callback(http);
            }
            Json::Value resp; resp["ok"] = true;
            auto http = HttpResponse::newHttpJsonResponse(resp);
            http->setStatusCode(k200OK); callback(http);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "EditMeasurement UPDATE error: " << e.base().what() << std::endl;
            Json::Value err; err["error"] = e.base().what();
            auto http = HttpResponse::newHttpJsonResponse(err);
            http->setStatusCode(k400BadRequest); callback(http);
        },
        p_id,
        d2s(optD(*json, "transparency")),
        d2s(optD(*json, "temperature")),
        d2s(optD(*json, "other_count")),
        d2s(optD(*json, "toxic_count")),
        d2s(optD(*json, "organic_count")),
        d2s(optD(*json, "mineral_count")),
        d2s(optD(*json, "ph")));
}