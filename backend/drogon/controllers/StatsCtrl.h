#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class StatsCtrl : public drogon::HttpSimpleController<StatsCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/stats", Get);
    PATH_LIST_END
};