#pragma once

#include <drogon/HttpSimpleController.h>

using namespace drogon;

class EditDataCtrl : public drogon::HttpSimpleController<EditDataCtrl>
{
  public:
    void asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void (const HttpResponsePtr &)> &&callback) override;
    PATH_LIST_BEGIN
    // list path definitions here;
        PATH_ADD("/api/edit_data", Post);
    PATH_LIST_END

  private:
    drogon::orm::DbClientPtr postgres = drogon::app().getDbClient();
};
