#pragma once

#include <drogon/HttpSimpleController.h>

using namespace drogon;

class TableCtrl : public drogon::HttpSimpleController<TableCtrl>
{
public:
    void asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback) override;
    PATH_LIST_BEGIN
        // list path definitions here;
        PATH_ADD("/api/lakes", Get);
    PATH_LIST_END

private:
    drogon::orm::DbClientPtr postgres = drogon::app().getDbClient();
};
