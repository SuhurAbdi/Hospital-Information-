<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('emergency_cases', function (Blueprint $table) {
            $table->id();

            // Patient involved in the emergency
            $table->foreignId('patient_id')
                ->constrained('patients')
                ->onDelete('cascade');

            // Hospital where the emergency is being handled
            $table->foreignId('hospital_id')
                ->constrained('hospitals')
                ->onDelete('cascade');

            // User who created the emergency case
            $table->foreignId('created_by')
                ->constrained('users')
                ->onDelete('cascade');

            // Emergency priority
            $table->string('priority')->default('emergency');

            // Current emergency status
            $table->string('status')->default('active');

            // Emergency description
            $table->text('description');

            // Time the emergency was acknowledged
            $table->timestamp('acknowledged_at')->nullable();

            // Time the emergency was resolved
            $table->timestamp('resolved_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('emergency_cases');
    }
};