package com.nhom.cinema.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI cinemaOpenAPI() {
        return new OpenAPI().info(new Info()
                .title("Cinema Booking REST API")
                .version("1.0.0")
                .description("Đề tài 6 - Hệ thống REST API quản lý đặt vé xem phim & sơ đồ ghế ngồi")
                .contact(new Contact().name("Nhóm - Chuyên đề Java (073129)")));
    }
}
