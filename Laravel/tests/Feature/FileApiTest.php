<?php

namespace Tests\Feature;

use App\Models\File;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FileApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_root_and_cors_health_endpoints(): void
    {
        $this->getJson('/api')
            ->assertOk()
            ->assertJson(['message' => 'API Root']);

        $this->getJson('/api/test-cors')
            ->assertOk()
            ->assertJson(['message' => 'CORS works!']);
    }

    public function test_upload_list_count_rename_and_delete_file(): void
    {
        Storage::fake();

        $upload = UploadedFile::fake()->create('report.txt', 12, 'text/plain');

        $this->post('/api/files', [
            'name' => 'report.txt',
            'file' => $upload,
        ])->assertCreated()
            ->assertJson(['message' => 'File uploaded successfully']);

        $this->assertDatabaseHas('files', ['name' => 'report.txt']);

        $this->getJson('/api/files/count')
            ->assertOk()
            ->assertJson(['total' => 1]);

        $this->getJson('/api/files')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonFragment(['name' => 'report.txt']);

        $this->putJson('/api/files/update/report.txt', [
            'name' => 'report-renamed.txt',
        ])->assertOk()
            ->assertJson(['message' => 'File renamed']);

        $this->assertDatabaseHas('files', ['name' => 'report-renamed.txt']);

        $file = File::where('name', 'report-renamed.txt')->firstOrFail();
        Storage::assertExists($file->path);

        $this->deleteJson('/api/files/delete/report-renamed.txt')
            ->assertOk()
            ->assertJson(['message' => 'File deleted']);

        $this->assertDatabaseMissing('files', ['name' => 'report-renamed.txt']);
        Storage::assertMissing($file->path);
    }

    public function test_upload_validation_rejects_missing_fields(): void
    {
        $this->postJson('/api/files', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['file', 'name']);
    }
}
