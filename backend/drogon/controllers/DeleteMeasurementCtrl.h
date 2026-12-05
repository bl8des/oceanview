#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class DeleteMeasurementCtrl : public drogon::HttpSimpleController<DeleteMeasurementCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/measurement/delete", Post);
    PATH_LIST_END
};