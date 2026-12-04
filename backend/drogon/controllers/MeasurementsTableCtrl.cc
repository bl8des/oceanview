#include "MeasurementsTableCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>

void MeasurementsTableCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();

    auto json = req->getJsonObject();
    std::string limit = json ? (*json)["limit"].asString() : "20";
    std::string offset = json ? (*json)["offset"].asString() : "0";

    postgres->execSqlAsync(
        "SELECT p.p_id, l.l_id, l.l_name, p.transparency, "
        "       p.transparency, p.temperature, "
        "       p.other_count, p.toxic_count, p.organic_count, p.mineral_count, "
        "       p.ph "
        "FROM pollution p "
        "LEFT JOIN lake l ON l.p_id = p.p_id "
        "ORDER BY p.p_id LIMIT $1::bigint OFFSET $2::bigint",
        [callback](const drogon::orm::Result& result) {
            Json::Value resp;
            Json::Value rows(Json::arrayValue);
            Json::Value cols(Json::arrayValue);

            if (result.size() > 0) {
                for (auto col : result[0]) cols.append(col.name());
            }

            for (auto row : result) {
                Json::Value item(Json::objectValue);
                for (auto col : row) {
                    item[col.name()] = col.isNull()
                        ? Json::Value(Json::nullValue)
                        : Json::Value(col.as<std::string>());
                }
                rows.append(item);
            }

            resp["rows"] = rows;
            resp["columns"] = cols;

            auto httpResp = HttpResponse::newHttpJsonResponse(resp);
            httpResp->setStatusCode(k200OK);
            callback(httpResp);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "MeasurementsTableCtrl DB error: " << e.base().what() << std::endl;
            Json::Value err;
            err["error"] = e.base().what();
            auto httpResp = HttpResponse::newHttpJsonResponse(err);
            httpResp->setStatusCode(k500InternalServerError);
            callback(httpResp);
        },
        limit, offset);
}