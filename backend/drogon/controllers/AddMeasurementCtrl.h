// AddMeasurementCtrl.h
#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class AddMeasurementCtrl : public drogon::HttpSimpleController<AddMeasurementCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/measurement/add", Post);
    PATH_LIST_END
};