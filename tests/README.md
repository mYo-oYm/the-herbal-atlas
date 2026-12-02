# Official classifier regression check

Run `npm run test:recognition-release` against the built subdirectory preview at http://127.0.0.1:4175/the-herbal-atlas/, or set TM_TEST_BASE to the public URL. This checks a real held-out-phone prediction, the 20-class label order, the new weights, original-encoder nearest neighbors, isolation from a cached old model, bilingual evaluation copy, source-file hashes, mobile width, and HTTP/script errors.

The raw dataset is not redistributed. Set TM_TEST_PHOTO to the source phone image whose id is the first entry in public/data/learning/recognition-report.json with truth 0 and top[0].index 0. Obtain the image from NB-TCM-CHM v3 and verify its SHA256 against that entry. The authoring checkout has a local fallback path to the same source image. The test requires Google Chrome at /Applications/Google Chrome.app/Contents/MacOS/Google Chrome.
