#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class NotifAdminCtrl : public drogon::HttpSimpleController<NotifAdminCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/table/notifications", Post);
    PATH_ADD("/api/notifications/accept", Post);
    PATH_ADD("/api/notifications/reject", Post);
    PATH_LIST_END
};