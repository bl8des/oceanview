#include "DeleteLakeCtrl.h"
#include <drogon/orm/Result.h>
#include <drogon/orm/Exception.h>
#include <json/json.h>
#include <iostream>

void DeleteLakeCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto postgres = drogon::app().getDbClient();
    auto json = req->getJsonObject();

    if (!json || !json->isMember("l_id")) {
        Json::Value err; err["error"] = "l_id is required";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    const Json::Value& v = (*json)["l_id"];
    long long l_id = 0;
    try {
        if (v.isIntegral())      l_id = v.asInt64();
        else if (v.isString())   l_id = std::stoll(v.asString());
        else throw std::invalid_argument("bad l_id");
    }
    catch (...) {
        Json::Value err; err["error"] = "l_id must be an integer";
        auto r = HttpResponse::newHttpJsonResponse(err);
        r->setStatusCode(k400BadRequest);
        return callback(r);
    }

    postgres->execSqlAsync(
        "DELETE FROM lake WHERE l_id = $1 RETURNING l_id",
        [callback](const drogon::orm::Result& r) {
            if (r.empty()) {
                Json::Value err; err["error"] = "not found";
                auto http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k404NotFound);
                return callback(http);
            }
            Json::Value resp;
            resp["ok"] = true;
            resp["l_id"] = (Json::Int64)r[0]["l_id"].as<long long>();
            auto http = HttpResponse::newHttpJsonResponse(resp);
            http->setStatusCode(k200OK);
            callback(http);
        },
        [callback](const drogon::orm::DrogonDbException& e) {
            std::cerr << "DeleteLake DB error: " << e.base().what() << std::endl;

            Json::Value err;
            auto http = HttpResponse::newHttpJsonResponse(err);

            // 23503 = foreign_key_violation: на озеро ссылаются другие таблицы
            auto sqlErr = dynamic_cast<const drogon::orm::SqlError*>(&e.base());
            if (sqlErr && sqlErr->sqlState() == "23503") {
                err["error"] = "Нельзя удалить: с этим озером связаны другие записи";
                http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k409Conflict);
            }
            else {
                err["error"] = e.base().what();
                http = HttpResponse::newHttpJsonResponse(err);
                http->setStatusCode(k400BadRequest);
            }
            callback(http);
        },
        l_id
    );
}