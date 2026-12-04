// EditMeasurementCtrl.h
#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class EditMeasurementCtrl : public drogon::HttpSimpleController<EditMeasurementCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/measurement/edit", Post);
    PATH_LIST_END
};