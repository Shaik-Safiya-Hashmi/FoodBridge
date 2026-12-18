
package com.foodbridge.backend.dto;

public class OrganizationResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String role;
    private String address;

    public OrganizationResponse(Long id, String name, String email,
                                String phone, String role, String address) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.address = address;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getRole() {
        return role;
    }

    public String getAddress() {
        return address;
    }
}
