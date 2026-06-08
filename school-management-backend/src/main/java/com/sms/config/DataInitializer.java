package com.sms.config;

import com.sms.entity.*;
import com.sms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Seeds a realistic, fully-populated demo dataset on first start so every screen
 * has meaningful content for a live demo.
 *
 * Demo logins (all created here):
 *   admin    / admin123       (ADMIN)
 *   teacher1 / teacher123      (TEACHER — class teacher of Grade 6 - A)
 *   student1 / student123      (STUDENT — first student of Grade 6 - A)
 *
 * Safe to run repeatedly: it no-ops if data already exists.
 */
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository          userRepository;
    private final AcademicYearRepository  academicYearRepository;
    private final SubjectRepository       subjectRepository;
    private final SchoolClassRepository   schoolClassRepository;
    private final TeacherRepository       teacherRepository;
    private final SectionRepository       sectionRepository;
    private final StudentRepository       studentRepository;
    private final AttendanceRepository    attendanceRepository;
    private final ExamRepository          examRepository;
    private final MarkRepository          markRepository;
    private final FeeStructureRepository  feeStructureRepository;
    private final FeePaymentRepository    feePaymentRepository;
    private final PasswordEncoder         passwordEncoder;

    // Reusable demo content
    private static final String[] FIRST_NAMES = {
            "Aarav", "Diya", "Vivaan", "Ananya", "Aditya", "Ishita",
            "Kabir", "Saanvi", "Reyansh", "Aadhya", "Arjun", "Myra",
            "Vihaan", "Pari", "Sai", "Anika", "Krishna", "Navya"
    };
    private static final String[] LAST_NAMES = {
            "Sharma", "Verma", "Patel", "Reddy", "Nair", "Iyer",
            "Gupta", "Singh", "Das", "Mehta", "Rao", "Kapoor"
    };
    private static final String[][] SUBJECTS = {
            {"English", "ENG"}, {"Mathematics", "MATH"}, {"Science", "SCI"},
            {"Social Studies", "SST"}, {"Computer Science", "CS"}
    };

    private int studentSeq = 0;
    private int receiptSeq = 0;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            System.out.println("[DataInitializer] Data already present — skipping seed.");
            return;
        }

        System.out.println("[DataInitializer] Seeding demo data…");

        // 1) Root admin
        userRepository.save(User.builder()
                .username("admin")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN).active(true).build());

        // 2) Academic year (current — chosen so today falls inside it)
        int y = LocalDate.now().getMonthValue() >= 4
                ? LocalDate.now().getYear() : LocalDate.now().getYear() - 1;
        AcademicYear year = academicYearRepository.save(AcademicYear.builder()
                .name(y + "-" + String.valueOf(y + 1).substring(2))
                .startDate(LocalDate.of(y, 4, 1))
                .endDate(LocalDate.of(y + 1, 3, 31))
                .current(true)
                .build());

        // 3) Subjects
        List<Subject> subjects = new ArrayList<>();
        for (String[] s : SUBJECTS) {
            subjects.add(subjectRepository.save(
                    Subject.builder().name(s[0]).code(s[1]).build()));
        }

        // 4) Classes (each offers every subject)
        List<SchoolClass> classes = new ArrayList<>();
        for (String name : new String[]{"Grade 6", "Grade 7", "Grade 8"}) {
            SchoolClass c = SchoolClass.builder()
                    .name(name)
                    .description(name + " — general curriculum")
                    .subjects(new ArrayList<>(subjects))
                    .build();
            classes.add(schoolClassRepository.save(c));
        }

        // 5) Teachers (each with a login account)
        String[][] teacherData = {
                {"Anita", "Sharma"}, {"Rajesh", "Kumar"}, {"Meera", "Nair"}
        };
        List<Teacher> teachers = new ArrayList<>();
        for (int i = 0; i < teacherData.length; i++) {
            String username = "teacher" + (i + 1);
            User u = userRepository.save(User.builder()
                    .username(username)
                    .password(passwordEncoder.encode("teacher123"))
                    .role(Role.TEACHER).active(true).build());
            Teacher t = teacherRepository.save(Teacher.builder()
                    .user(u)
                    .firstName(teacherData[i][0])
                    .lastName(teacherData[i][1])
                    .employeeCode(String.format("EMP-%03d", i + 1))
                    .phone("98765-4320" + i)
                    .email(username + "@edumanage.demo")
                    .address((i + 12) + " Teachers' Colony, Springfield")
                    .active(true).build());
            teachers.add(t);
        }

        // 6) One section per class, with a class teacher
        List<Section> sections = new ArrayList<>();
        for (int i = 0; i < classes.size(); i++) {
            Section sec = sectionRepository.save(Section.builder()
                    .schoolClass(classes.get(i))
                    .name("A")
                    .classTeacher(teachers.get(i))
                    .academicYear(year)
                    .build());
            sections.add(sec);
        }

        // 7) Fee structures per class (Tuition monthly, Transport monthly, Lab annual)
        for (int i = 0; i < classes.size(); i++) {
            SchoolClass c = classes.get(i);
            double tuition = 2000 + i * 500;   // higher grades cost a bit more
            feeStructureRepository.save(feeStructure(c, year, "Tuition Fee",
                    tuition, FeeFrequency.MONTHLY, "Monthly tuition"));
            feeStructureRepository.save(feeStructure(c, year, "Transport Fee",
                    800, FeeFrequency.MONTHLY, "Bus service"));
            feeStructureRepository.save(feeStructure(c, year, "Lab & Library",
                    3000, FeeFrequency.ANNUAL, "Annual lab and library charges"));
        }

        // 8) Exams + students + attendance + marks + fee payments, per section
        LocalDate today = LocalDate.now();
        boolean firstStudentLinked = false;

        for (int si = 0; si < sections.size(); si++) {
            Section sec = sections.get(si);

            Exam unitTest = examRepository.save(Exam.builder()
                    .name("Unit Test 1").section(sec)
                    .examDate(today.minusDays(60))
                    .totalMarks(100.0).passingMarks(35.0).build());
            Exam midTerm = examRepository.save(Exam.builder()
                    .name("Mid Term").section(sec)
                    .examDate(today.minusDays(25))
                    .totalMarks(100.0).passingMarks(35.0).build());

            List<FeeStructure> classFees =
                    feeStructureRepository.findBySchoolClass_IdAndAcademicYear_Id(
                            sec.getSchoolClass().getId(), year.getId());

            for (int k = 0; k < 6; k++) {
                int globalIdx = si * 6 + k;
                studentSeq++;

                Student.StudentBuilder sb = Student.builder()
                        .studentCode(String.format("ADM-%d-%04d", y, studentSeq))
                        .firstName(FIRST_NAMES[globalIdx % FIRST_NAMES.length])
                        .lastName(LAST_NAMES[globalIdx % LAST_NAMES.length])
                        .dateOfBirth(LocalDate.of(y - 12 - si, 1 + (globalIdx % 12), 1 + (globalIdx % 27)))
                        .gender(globalIdx % 2 == 0 ? Gender.MALE : Gender.FEMALE)
                        .address((globalIdx + 1) + " Maple Street, Springfield")
                        .parentName("Mr. " + LAST_NAMES[globalIdx % LAST_NAMES.length])
                        .parentPhone(String.format("99887-%05d", 10000 + globalIdx))
                        .parentEmail("parent" + (globalIdx + 1) + "@edumanage.demo")
                        .section(sec)
                        .active(true);

                // Give the very first student a login so the STUDENT role is demoable
                if (!firstStudentLinked) {
                    User su = userRepository.save(User.builder()
                            .username("student1")
                            .password(passwordEncoder.encode("student123"))
                            .role(Role.STUDENT).active(true).build());
                    sb.user(su);
                    firstStudentLinked = true;
                }

                Student student = studentRepository.save(sb.build());

                seedAttendance(student, sec, today, globalIdx);
                seedMarks(student, unitTest, midTerm, subjects, globalIdx);
                seedFeePayments(student, classFees, today, globalIdx);
            }
        }

        System.out.println("[DataInitializer] Demo data ready. "
                + "Logins → admin/admin123, teacher1/teacher123, student1/student123");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private FeeStructure feeStructure(SchoolClass c, AcademicYear year, String type,
                                      double amount, FeeFrequency freq, String desc) {
        return FeeStructure.builder()
                .schoolClass(c).academicYear(year)
                .feeType(type).amount(amount).frequency(freq).description(desc)
                .build();
    }

    /** ~20 recent school days, mostly present with a sprinkle of absences/lates. */
    private void seedAttendance(Student student, Section sec, LocalDate today, int idx) {
        int created = 0;
        LocalDate d = today;
        while (created < 20) {
            d = d.minusDays(1);
            if (d.getDayOfWeek() == DayOfWeek.SATURDAY || d.getDayOfWeek() == DayOfWeek.SUNDAY) {
                continue;
            }
            AttendanceStatus status = AttendanceStatus.PRESENT;
            int mod = (created + idx) % 11;
            if (mod == 3) status = AttendanceStatus.ABSENT;
            else if (mod == 7) status = AttendanceStatus.LATE;
            else if (mod == 9) status = AttendanceStatus.HALF_DAY;

            attendanceRepository.save(Attendance.builder()
                    .student(student).section(sec).date(d).status(status)
                    .remarks(status == AttendanceStatus.ABSENT ? "Informed leave" : null)
                    .build());
            created++;
        }
    }

    /** Marks for every subject in both exams, with grade + pass flag set. */
    private void seedMarks(Student student, Exam unitTest, Exam midTerm,
                           List<Subject> subjects, int idx) {
        for (Exam exam : new Exam[]{unitTest, midTerm}) {
            int examBoost = exam == midTerm ? 4 : 0;   // students improve by mid term
            for (int s = 0; s < subjects.size(); s++) {
                // Deterministic but varied score in a believable 40–96 range
                int base = 62 + ((idx * 7 + s * 13 + examBoost * 3) % 35) - 5;
                double obtained = Math.min(96, Math.max(40, base + examBoost));
                double pct = (obtained / exam.getTotalMarks()) * 100;

                markRepository.save(Mark.builder()
                        .exam(exam).student(student).subject(subjects.get(s))
                        .marksObtained(obtained)
                        .maxMarks(exam.getTotalMarks())
                        .grade(com.sms.util.GradeCalculator.calculateGrade(pct))
                        .passed(obtained >= exam.getPassingMarks())
                        .build());
            }
        }
    }

    /** Partial fee payments so balances/dues are visible on the fees screens. */
    private void seedFeePayments(Student student, List<FeeStructure> classFees,
                                 LocalDate today, int idx) {
        for (FeeStructure fs : classFees) {
            if (fs.getFrequency() == FeeFrequency.MONTHLY) {
                // Pay 3–5 months so a balance remains for the year
                int months = 3 + (idx % 3);
                for (int m = 0; m < months; m++) {
                    receiptSeq++;
                    feePaymentRepository.save(FeePayment.builder()
                            .student(student).feeStructure(fs)
                            .amountPaid(fs.getAmount())
                            .paymentDate(today.minusMonths(months - m))
                            .receiptNumber(String.format("RCP-%d-%05d", today.getYear(), receiptSeq))
                            .paymentMode(PaymentMode.values()[idx % PaymentMode.values().length])
                            .remarks("Month " + (m + 1) + " installment")
                            .build());
                }
            } else if (idx % 2 == 0) {
                // Some students have cleared the annual Lab & Library fee
                receiptSeq++;
                feePaymentRepository.save(FeePayment.builder()
                        .student(student).feeStructure(fs)
                        .amountPaid(fs.getAmount())
                        .paymentDate(today.minusDays(40))
                        .receiptNumber(String.format("RCP-%d-%05d", today.getYear(), receiptSeq))
                        .paymentMode(PaymentMode.ONLINE_TRANSFER)
                        .remarks("Annual fee paid")
                        .build());
            }
        }
    }
}
