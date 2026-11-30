#include <drogon/drogon.h>
#include <iostream>
int main() {
    //Set HTTP listener address and port
    drogon::app().addListener("0.0.0.0", 80);
    drogon::app().enableSession(1200);
    //Load config file
    //drogon::app().loadConfigFile("../config.json");
    //drogon::app().loadConfigFile("../config.yaml");
    //Run HTTP framework,the method will block in the internal event loop
    drogon::app().createDbClient(
        "postgresql",
        std::getenv("DB_HOST"),
        5432,
        std::getenv("DB_NAME"),
        std::getenv("DB_USER"),
        std::getenv("DB_PASSWORD")
    );
    drogon::app().run();
    return 0;
}
