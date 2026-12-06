#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class NotificationCtrl : public drogon::HttpSimpleController<NotificationCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/notifications", Post);
    PATH_LIST_END
};