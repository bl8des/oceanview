#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class EditUserCtrl : public drogon::HttpSimpleController<EditUserCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/user/edit", Post);
    PATH_LIST_END
};