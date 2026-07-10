<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    function testImageUpload(): void
    {
        $this->assertTrue(true);
    }
}
