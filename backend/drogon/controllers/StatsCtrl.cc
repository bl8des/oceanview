#include "StatsCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>

void StatsCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto db = drogon::app().getDbClient();

    auto sendErr = [callback](const std::string& msg) {
        Json::Value err; err["error"] = msg;
        auto http = HttpResponse::newHttpJsonResponse(err);
        http->setStatusCode(k500InternalServerError);
        callback(http);
        };

    db->execSqlAsync(
        "SELECT "
        " (SELECT count(*) FROM lake) AS lakes, "
        " (SELECT count(*) FROM pollution) AS measurements, "
        " (SELECT count(*) FROM lake WHERE p_id IS NOT NULL) AS lakes_measured, "
        " (SELECT count(*) FROM users) AS users, "
        " (SELECT sum(area)::float8 FROM lake) AS total_area, "
        " (SELECT avg(ph)::float8 FROM pollution) AS avg_ph, "
        " (SELECT avg(transparency)::float8 FROM pollution) AS avg_transparency, "
        " (SELECT avg(temperature)::float8 FROM pollution) AS avg_temperature, "
        " (SELECT COALESCE(sum(other_count),0) FROM pollution) AS other_count, "
        " (SELECT COALESCE(sum(toxic_count),0) FROM pollution) AS toxic_count, "
        " (SELECT COALESCE(sum(organic_count),0) FROM pollution) AS organic_count, "
        " (SELECT COALESCE(sum(mineral_count),0) FROM pollution) AS mineral_count",
        [db, callback, sendErr](const drogon::orm::Result& r) {
            const auto& row = r[0];
            Json::Value out;

            for (auto k : { "lakes", "measurements", "lakes_measured", "users",
                           "other_count", "toxic_count", "organic_count", "mineral_count" })
                out[k] = (Json::Int64)row[k].as<long long>();

            for (auto k : { "total_area", "avg_ph", "avg_transparency", "avg_temperature" })
                out[k] = row[k].isNull() ? Json::Value(Json::nullValue)
                : Json::Value(row[k].as<double>());

            // последние добавленные озёра
            db->execSqlAsync(
                "SELECT l_name, area::float8 AS area FROM lake ORDER BY l_id DESC LIMIT 5",
                [callback, out](const drogon::orm::Result& r2) mutable {
                    out["recent"] = Json::Value(Json::arrayValue);
                    for (const auto& row2 : r2) {
                        Json::Value l;
                        l["l_name"] = row2["l_name"].as<std::string>();
                        l["area"] = row2["area"].isNull() ? Json::Value(Json::nullValue)
                            : Json::Value(row2["area"].as<double>());
                        out["recent"].append(l);
                    }
                    callback(HttpResponse::newHttpJsonResponse(out));
                },
                [sendErr](const drogon::orm::DrogonDbException& e) {
                    std::cerr << "Stats recent error: " << e.base().what() << std::endl;
                    sendErr("Ошибка базы данных");
                });
        },
        [sendErr](const drogon::orm::DrogonDbException& e) {
            std::cerr << "Stats error: " << e.base().what() << std::endl;
            sendErr("Ошибка базы данных");
        });
}