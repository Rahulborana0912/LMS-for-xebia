package com.lms.backend.learning.dashboard.dto;

public class EnrollmentAnalyticsResponse {

    private String label;
    private long enrollments;

    public EnrollmentAnalyticsResponse() {
    }

    public EnrollmentAnalyticsResponse(String label, long enrollments) {
        this.label = label;
        this.enrollments = enrollments;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public long getEnrollments() {
        return enrollments;
    }

    public void setEnrollments(long enrollments) {
        this.enrollments = enrollments;
    }
}