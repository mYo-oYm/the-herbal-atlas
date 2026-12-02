The Herbal Atlas — official Teachable Machine web model
Model ID: tm-web-20261202
Trained in: https://teachablemachine.withgoogle.com/train/image (2.4.19)
Data: NB-TCM-CHM v3, Ningbo University
Authors: Dingcheng Tian, Cui Zhou, Yu Wang, Ruyi Zhang, Yudong Yao
DOI / source: https://data.mendeley.com/datasets/2kjmzjyrmd/3 / 10.17632/2kjmzjyrmd.3
Dataset licence: CC BY 4.0; identified third-party image rights remain applicable.
Training: 3360 exact-hash-deduplicated web images; no phone-test images included; 45 epochs, batch 32, learning rate 0.001.
Inputs: source images placed whole on a white 224px square, JPEG Q95; no generated tissue or mirroring.
Architecture: frozen MobileNetV2 alpha .35, global average pool 1280, Dense 100 ReLU, Dense 20 softmax.
Held-out phone test: 272/400 top-1 (68.00%); 365/400 top-3 (91.25%).
This is a closed-set image experiment, not specimen identification, clinical evidence or calibrated confidence. Near-duplicate/specimen identities are unavailable.

model.json, metadata.json and weights.bin are byte-identical to the official website export. model-package.zip is the original official export ZIP. The old nb-tcm-chm model and its 256D/64D atlas feature snapshots remain separate and unchanged.
Evaluation/provenance: ../../../data/learning/recognition-report.json
