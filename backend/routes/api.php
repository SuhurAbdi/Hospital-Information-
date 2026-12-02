<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Models\User;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CountryController;
use App\Http\Controllers\Api\RegionController;
use App\Http\Controllers\Api\HospitalController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\SpecializationController;
use App\Http\Controllers\Api\DoctorSpecializationController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\MedicalRecordController;
use App\Http\Controllers\Api\ConsultationController;
use App\Http\Controllers\Api\ConsultationMessageController;
use App\Http\Controllers\Api\EmergencyCaseController;
use App\Http\Controllers\Api\NotificationController;

// Public login
Route::post('/login', [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {

    // Administrator-only staff account creation
    Route::post('/register', [AuthController::class, 'register'])
        ->middleware('role:admin');

    // Current authenticated user
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Administrator dashboard statistics
    Route::get('/admin/dashboard-stats', function () {
        return response()->json([
            'total_users' => User::count(),
            'doctors' => User::where('role', 'doctor')->count(),
            'specialists' => User::where('role', 'specialist')->count(),
            'nurses' => User::where('role', 'nurse')->count(),
            'receptionists' => User::where('role', 'receptionist')->count(),
            'administrators' => User::where('role', 'admin')->count(),
        ]);
    })->middleware('role:admin');

    // Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // Countries
    Route::apiResource('countries', CountryController::class);

    // Regions
    Route::apiResource('regions', RegionController::class);

    // Hospitals
    Route::apiResource('hospitals', HospitalController::class);

    // Departments
    Route::apiResource('departments', DepartmentController::class);

    // Doctors
    Route::apiResource('doctors', DoctorController::class);

    // Specializations
    Route::apiResource('specializations', SpecializationController::class);

    // Doctor Specializations
    Route::post(
        '/doctors/{doctor}/specializations',
        [DoctorSpecializationController::class, 'store']
    );

    Route::delete(
        '/doctors/{doctor}/specializations/{specialization}',
        [DoctorSpecializationController::class, 'destroy']
    );

    // Patients
    Route::apiResource('patients', PatientController::class)
        ->middleware('role:admin,doctor,specialist,nurse');

    // Medical Records
    Route::apiResource('medical-records', MedicalRecordController::class)
        ->middleware('role:admin,doctor,specialist,nurse');

    // Consultations
    Route::apiResource('consultations', ConsultationController::class)
        ->middleware('role:admin,doctor,specialist,nurse');

    // Consultation Messages
    Route::apiResource(
        'consultation-messages',
        ConsultationMessageController::class
    )->middleware('role:doctor,specialist');

    // Emergency Cases
    Route::get(
        '/emergency-cases/deleted',
        [EmergencyCaseController::class, 'deleted']
    );

    Route::apiResource(
        'emergency-cases',
        EmergencyCaseController::class
    );

    // Restore Emergency Case
    Route::post(
        '/emergency-cases/{id}/restore',
        [EmergencyCaseController::class, 'restore']
    );

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index'])
        ->middleware('role:admin,doctor,specialist,nurse,receptionist');

    Route::get(
        '/notifications/unread-count',
        [NotificationController::class, 'unreadCount']
    )->middleware('role:admin,doctor,specialist,nurse,receptionist');

    Route::put(
        '/notifications/{id}/read',
        [NotificationController::class, 'markAsRead']
    )->middleware('role:admin,doctor,specialist,nurse,receptionist');

    Route::put(
        '/notifications/read-all',
        [NotificationController::class, 'markAllAsRead']
    )->middleware('role:admin,doctor,specialist,nurse,receptionist');
});
