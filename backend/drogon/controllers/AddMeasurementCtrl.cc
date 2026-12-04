// AddMeasurementCtrl.cc
#include "AddMeasurementCtrl.h"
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

void AddMeasurementCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();
    if (!json) {
        Json::Value err; err["error"] = "empty body";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest); return callback(r);
    }

    // lake_id — необязательный
    std::optional<long long> lake_id;
    if ((*json).isMember("lake_id") && !(*json)["lake_id"].isNull()) {
        if ((*json)["lake_id"].isNumeric())        lake_id = (*json)["lake_id"].asInt64();
        else if ((*json)["lake_id"].isString() && !(*json)["lake_id"].asString().empty())
            lake_id = std::stoll((*json)["lake_id"].asString());
    }

    auto trans = postgres->newTransaction();

    trans->execSqlAsync(
        "INSERT INTO pollution (transparency, temperature, other_count, toxic_count, organic_count, mineral_count, ph) "
        "VALUES (NULLIF($1,'')::real, NULLIF($2,'')::real, "
        "        NULLIF($3,'')::real::int,  NULLIF($4,'')::real::int,  NULLIF($5,'')::real::int,  NULLIF($6,'')::real::int, "
        "        NULLIF($7,'')::real) "
        "RETURNING p_id",
        [trans, callback, lake_id](const drogon::orm::Result& r) mutable {
            const long long p_id = r[0]["p_id"].as<long long>();

            // если озеро указано — привязываем
            if (lake_id.has_value()) {
                trans->execSqlAsync(
                    "UPDATE lake SET p_id = $1 WHERE l_id = $2",
                    [trans, callback, p_id](const drogon::orm::Result& r2) mutable {
                        if (r2.affectedRows() == 0) {
                            // озеро не найдено — откатываем
                            trans->rollback();
                            Json::Value err; err["error"] = "Озеро с таким ID не найдено";
                            auto http = HttpResponse::newHttpJsonResponse(err);
                            http->setStatusCode(k400BadRequest); return callback(http);
                        }
                        trans.reset();
                        Json::Value resp; resp["ok"] = true; resp["p_id"] = (Json::Int64)p_id;
                        auto http = HttpResponse::newHttpJsonResponse(resp);
                        http->setStatusCode(k201Created); callback(http);
                    },
                    [trans, callback](const drogon::orm::DrogonDbException& e) mutable {
                        std::cerr << "AddMeasurement lake UPDATE error: " << e.base().what() << std::endl;
                        trans->rollback();
                        Json::Value err; err["error"] = e.base().what();
                        auto http = HttpResponse::newHttpJsonResponse(err);
                        http->setStatusCode(k400BadRequest); callback(http);
                    },
                    p_id, *lake_id);
            }
            else {
                trans.reset();
                Json::Value resp; resp["ok"] = true; resp["p_id"] = (Json::Int64)p_id;
                auto http = HttpResponse::newHttpJsonResponse(resp);
                http->setStatusCode(k201Created); callback(http);
            }
        },
        [trans, callback](const drogon::orm::DrogonDbException& e) mutable {
            std::cerr << "AddMeasurement INSERT error: " << e.base().what() << std::endl;
            trans->rollback();
            Json::Value err; err["error"] = e.base().what();
            auto http = HttpResponse::newHttpJsonResponse(err);
            http->setStatusCode(k400BadRequest); callback(http);
        },
        d2s(optD(*json, "transparency")),
        d2s(optD(*json, "temperature")),
        d2s(optD(*json, "other_count")),
        d2s(optD(*json, "toxic_count")),
        d2s(optD(*json, "organic_count")),
        d2s(optD(*json, "mineral_count")),
        d2s(optD(*json, "ph")));
}