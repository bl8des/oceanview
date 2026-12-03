#pragma once

#include <drogon/HttpSimpleController.h>
#include <drogon/orm/DbClient.h>
#include <functional>
#include <string>

using namespace drogon;

class TableCtrl : public drogon::HttpSimpleController<TableCtrl>
{
public:
    void asyncHandleHttpRequest(const HttpRequestPtr& req,
        std::function<void(const HttpResponsePtr&)>&& callback) override;

    PATH_LIST_BEGIN
        // фронт шлёт POST с JSON {limit, offset}
        PATH_ADD("/api/table/lakes", Post);
    PATH_LIST_END
};