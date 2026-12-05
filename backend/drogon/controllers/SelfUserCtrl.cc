#include "SelfUserCtrl.h"
#include <json/json.h>

void SelfUserCtrl::asyncHandleHttpRequest(
    const HttpRequestPtr& req,
    std::function<void(const HttpResponsePtr&)>&& callback)
{
    auto uid = req->session()->getOptional<long long>("u_id");
    Json::Value resp;
    if (!uid.has_value()) {
        resp["error"] = "no u_id in session";
        auto http = HttpResponse::newHttpJsonResponse(resp);
        http->setStatusCode(k401Unauthorized);
        return callback(http);
    }
    resp["u_id"] = (Json::Int64)*uid;
    callback(HttpResponse::newHttpJsonResponse(resp));
}