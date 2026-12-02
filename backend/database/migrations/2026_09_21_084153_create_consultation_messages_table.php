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
        Schema::create('consultation_messages', function (Blueprint $table) {
            $table->id();

            // Consultation this message belongs to
            $table->foreignId('consultation_id')
                ->constrained('consultations')
                ->onDelete('cascade');

            // User who sent the message
            $table->foreignId('sender_id')
                ->constrained('users')
                ->onDelete('cascade');

            // Message content
            $table->text('message');

            // Optional attachment
            $table->string('attachment')->nullable();

            // When the message was read
            $table->timestamp('read_at')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultation_messages');
    }
};