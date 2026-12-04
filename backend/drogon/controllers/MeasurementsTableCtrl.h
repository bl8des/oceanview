#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class MeasurementsTableCtrl : public drogon::HttpSimpleController<MeasurementsTableCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/table/measurements", Post);
    PATH_LIST_END
};