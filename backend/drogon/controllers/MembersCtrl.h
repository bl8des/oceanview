#pragma once
#include <drogon/HttpSimpleController.h>
#include <functional>

using namespace drogon;

class MembersCtrl : public drogon::HttpSimpleController<MembersCtrl>
{
public:
    void asyncHandleHttpRequest(
        const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        PATH_ADD("/api/table/members", Post);
    PATH_ADD("/api/members/count", Get);
    PATH_LIST_END
};