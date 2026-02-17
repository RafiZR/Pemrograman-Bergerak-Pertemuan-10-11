import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Mahasiswa {
  id?: number;
  nim: string;              // ✅ ADA
  nama: string;
  jurusan: string;
  jenis_kelamin: 'L' | 'P'; // ✅ ADA
  created_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api/mahasiswa';

  constructor(private http: HttpClient) { }

  getMahasiswa(): Observable<Mahasiswa[]> {
    return this.http.get<Mahasiswa[]>(this.apiUrl);
  }

  getMahasiswaById(id: number): Observable<Mahasiswa> {
    return this.http.get<Mahasiswa>(`${this.apiUrl}/${id}`);
  }

  tambahMahasiswa(data: Mahasiswa): Observable<any> {
    return this.http.post(this.apiUrl, data);
  }

  updateMahasiswa(id: number, data: Mahasiswa): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, data);
  }

  deleteMahasiswa(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
