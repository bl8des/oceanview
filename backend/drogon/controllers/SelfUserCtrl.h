#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class SelfUserCtrl : public drogon::HttpSimpleController<SelfUserCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/user/self", Get);
    PATH_LIST_END
};