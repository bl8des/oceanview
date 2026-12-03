#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>
#include <string>

using namespace drogon;

class AddLakeCtrl : public drogon::HttpSimpleController<AddLakeCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/lake/add", Post);
    PATH_LIST_END
};