#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class DeleteUserCtrl : public drogon::HttpSimpleController<DeleteUserCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/user/delete", Post);
    PATH_LIST_END
};