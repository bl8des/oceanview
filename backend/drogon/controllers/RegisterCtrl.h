#include <drogon/HttpSimpleController.h>

using namespace drogon;

class RegisterCtrl : public drogon::HttpSimpleController<RegisterCtrl>
{
public:
    void asyncHandleHttpRequest(const HttpRequestPtr& req, std::function<void(const HttpResponsePtr&)>&& callback) override;
    PATH_LIST_BEGIN
        PATH_ADD("/api/register", Post);
    // list path definitions here;
    // PATH_ADD("/path", "filter1", "filter2", HttpMethod1, HttpMethod2...);
    PATH_LIST_END

private:
    drogon::orm::DbClientPtr postgres = drogon::app().getDbClient();
};
