import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonInput, IonSelect, IonSelectOption, IonButton,
  IonList, IonItem, IonLabel, IonText, IonIcon,
  IonSpinner, IonBadge, IonRadioGroup, IonRadio,
  IonSearchbar, IonRefresher, IonRefresherContent,
  IonItemSliding, IonItemOptions, IonItemOption,
  AlertController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  checkmarkCircle, addCircle, closeCircle,
  folderOpenOutline, schoolOutline,
  createOutline, trashOutline, searchOutline,
  personOutline, maleFemaleOutline, cardOutline
} from 'ionicons/icons';

import { ApiService, Mahasiswa } from '../services/api.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonInput, IonSelect, IonSelectOption, IonButton,
    IonList, IonItem, IonLabel, IonText, IonIcon,
    IonSpinner, IonBadge, IonRadioGroup, IonRadio,
    IonSearchbar, IonRefresher, IonRefresherContent,
    IonItemSliding, IonItemOptions, IonItemOption
  ]
})
export class HomePage implements OnInit {
  listMahasiswa: Mahasiswa[] = [];
  listMahasiswaFiltered: Mahasiswa[] = [];  // ✅ Untuk live search

  // Form Variables
  inputNim: string = '';
  inputNama: string = '';
  inputProdi: string = '';
  inputJenisKelamin: 'L' | 'P' = 'L';
  idEdit: number | null = null;

  // UI State
  isLoading: boolean = false;
  searchQuery: string = '';  // ✅ Untuk live search

  constructor(
    private api: ApiService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    addIcons({
      'checkmark-circle': checkmarkCircle,
      'add-circle': addCircle,
      'close-circle': closeCircle,
      'folder-open-outline': folderOpenOutline,
      'school-outline': schoolOutline,
      'create-outline': createOutline,
      'trash-outline': trashOutline,
      'search-outline': searchOutline,
      'person-outline': personOutline,
      'male-female-outline': maleFemaleOutline,
      'card-outline': cardOutline
    });
  }

  ngOnInit() {
    this.loadData();
  }

  // ============ LOAD DATA ============
  loadData() {
    this.isLoading = true;
    this.api.getMahasiswa().subscribe({
      next: (data) => {
        this.listMahasiswa = data;
        this.listMahasiswaFiltered = data;  // ✅ Set filtered list
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading data:', err);
        this.tampilkanToast('Gagal memuat data', 'danger');
        this.isLoading = false;
      }
    });
  }

  // ============ PULL TO REFRESH ✅ ============
  handleRefresh(event: any) {
    this.api.getMahasiswa().subscribe({
      next: (data) => {
        this.listMahasiswa = data;
        this.filterData();  // Re-apply filter
        event.target.complete();
        this.tampilkanToast('Data berhasil diperbarui', 'success');
      },
      error: (err) => {
        console.error('Error refresh:', err);
        event.target.complete();
        this.tampilkanToast('Gagal memperbarui data', 'danger');
      }
    });
  }

  // ============ LIVE SEARCH ✅ ============
  filterData() {
    const query = this.searchQuery.toLowerCase().trim();

    if (query === '') {
      this.listMahasiswaFiltered = this.listMahasiswa;
    } else {
      this.listMahasiswaFiltered = this.listMahasiswa.filter(mhs =>
        mhs.nama.toLowerCase().includes(query) ||
        mhs.nim.toLowerCase().includes(query) ||
        mhs.jurusan.toLowerCase().includes(query)
      );
    }
  }

  // ============ CREATE & UPDATE ============
  simpanData() {
    // Validasi input
    if (!this.inputNim.trim() || !this.inputNama.trim() ||
        !this.inputProdi.trim() || !this.inputJenisKelamin) {
      this.tampilkanToast('Semua field harus diisi!', 'warning');
      return;
    }

    const data: Mahasiswa = {
      nim: this.inputNim.trim(),
      nama: this.inputNama.trim(),
      jurusan: this.inputProdi.trim(),
      jenis_kelamin: this.inputJenisKelamin
    };

    if (this.idEdit) {
      // MODE EDIT (UPDATE)
      this.api.updateMahasiswa(this.idEdit, data).subscribe({
        next: () => {
          this.tampilkanToast('✅ Data berhasil diupdate!', 'success');
          this.resetForm();
          this.loadData();
        },
        error: (err) => {
          console.error('Error update:', err);
          // ✅ Handle duplicate NIM error
          if (err.error?.code === 'DUPLICATE_NIM') {
            this.tampilkanToast(`❌ ${err.error.error}`, 'danger');
          } else {
            this.tampilkanToast('❌ Gagal update data', 'danger');
          }
        }
      });
    } else {
      // MODE TAMBAH (CREATE)
      this.api.tambahMahasiswa(data).subscribe({
        next: () => {
          this.tampilkanToast('✅ Data berhasil ditambahkan!', 'primary');
          this.resetForm();
          this.loadData();
        },
        error: (err) => {
          console.error('Error create:', err);
          // ✅ Handle duplicate NIM error
          if (err.error?.code === 'DUPLICATE_NIM') {
            this.tampilkanToast(`❌ ${err.error.error}`, 'danger');
          } else {
            this.tampilkanToast('❌ Gagal menambah data', 'danger');
          }
        }
      });
    }
  }

  // ============ EDIT MODE ============
  editData(mhs: Mahasiswa, slidingItem?: IonItemSliding) {
    this.idEdit = mhs.id!;
    this.inputNim = mhs.nim;
    this.inputNama = mhs.nama;
    this.inputProdi = mhs.jurusan;
    this.inputJenisKelamin = mhs.jenis_kelamin;

    // Close sliding item
    if (slidingItem) {
      slidingItem.close();
    }

    // Scroll ke form
    const formCard = document.querySelector('ion-card');
    formCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ============ RESET FORM ============
  resetForm() {
    this.idEdit = null;
    this.inputNim = '';
    this.inputNama = '';
    this.inputProdi = '';
    this.inputJenisKelamin = 'L';
  }

  // ============ DELETE WITH CONFIRMATION ============
  async konfirmasiHapus(mhs: Mahasiswa, slidingItem?: IonItemSliding) {
    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Hapus',
      message: `Yakin ingin menghapus data <strong>${mhs.nama}</strong> (NIM: ${mhs.nim})?`,
      buttons: [
        {
          text: 'Batal',
          role: 'cancel',
          handler: () => {
            if (slidingItem) slidingItem.close();
          }
        },
        {
          text: 'Hapus',
          role: 'confirm',
          handler: () => {
            this.hapusData(mhs.id!);
            if (slidingItem) slidingItem.close();
          }
        }
      ]
    });

    await alert.present();
  }

  hapusData(id: number) {
    this.api.deleteMahasiswa(id).subscribe({
      next: () => {
        this.tampilkanToast('🗑️ Data berhasil dihapus', 'danger');
        this.loadData();

        if (this.idEdit === id) {
          this.resetForm();
        }
      },
      error: (err) => {
        console.error('Error delete:', err);
        this.tampilkanToast('❌ Gagal menghapus data', 'danger');
      }
    });
  }

  // ============ TOAST NOTIFICATION ============
  async tampilkanToast(pesan: string, warna: string) {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2500,
      color: warna,
      position: 'bottom'
    });
    await toast.present();
  }

  // ============ HELPER FUNCTIONS ============
  getJenisKelaminLabel(jk: string): string {
    return jk === 'L' ? 'Laki-laki' : 'Perempuan';
  }
}
