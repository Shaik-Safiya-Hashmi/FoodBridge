package com.foodbridge.backend.dto;

public class ProfileResponse {

    private Long userId;
    private String name;
    private String email;
    private String phone;
    private String role;
    private String address;

    public ProfileResponse(Long userId, String name,
            String email, String phone, String role, String address) {

        this.userId = userId;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.address = address;
    }

    public Long getUserId() { return userId; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public String getAddress() { return address; }
}