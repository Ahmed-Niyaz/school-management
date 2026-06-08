package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "marks",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_mark_exam_student_subject",
                columnNames = {"exam_id", "student_id", "subject_id"}
        )
)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Mark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(nullable = false)
    private Double marksObtained;

    @Column(nullable = false)
    private Double maxMarks;

    private String grade;          // "A+", "A", "B" — set at service layer
    private Boolean passed;
}