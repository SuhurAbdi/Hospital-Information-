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
        Schema::create('consultations', function (Blueprint $table) {
            $table->id();

            // Patient who needs the consultation
            $table->foreignId('patient_id')
                ->constrained('patients')
                ->onDelete('cascade');

            // Doctor requesting the consultation
            $table->foreignId('requesting_doctor_id')
                ->constrained('doctors')
                ->onDelete('cascade');

            // Specialist/doctor receiving the consultation
            $table->foreignId('specialist_id')
                ->nullable()
                ->constrained('doctors')
                ->nullOnDelete();

            // Consultation priority
            $table->string('priority')->default('normal');

            // Consultation status
            $table->string('status')->default('pending');

            // Doctor's consultation question
            $table->text('question');

            // Specialist's response
            $table->text('response')->nullable();

            // Time when consultation was answered
            $table->timestamp('responded_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultations');
    }
};