package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "subjects")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Subject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;           // e.g. "Mathematics"

    @Column(unique = true, nullable = false)
    private String code;           // e.g. "MATH"

    @ManyToMany(mappedBy = "subjects")
    @Builder.Default
    private List<SchoolClass> schoolClasses = new ArrayList<>();
}