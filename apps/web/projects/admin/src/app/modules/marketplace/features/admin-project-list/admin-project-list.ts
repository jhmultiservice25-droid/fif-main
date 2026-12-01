import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { humanizeToken } from '@/app/shared/helpers';
import { IAdminListPage, IAdminProjectListItem, IApiSuccess } from '@/app/shared/interfaces';

@Component({
  templateUrl: './admin-project-list.html',
  imports: [MatButtonModule, MatCardModule, MatIconModule, MatPaginatorModule, MatTableModule, RouterLink]
})
export default class AdminProjectList {
  private readonly http = inject(HttpClient);

  protected readonly page = signal(1);
  protected readonly pageSize = signal(20);
  protected readonly isExporting = signal(false);
  protected readonly exportError = signal('');
  protected readonly displayedColumns = ['innovator', 'contact', 'title', 'status', 'consent', 'updatedAt', 'actions'];

  protected readonly projectsResource = httpResource<IApiSuccess<IAdminListPage<IAdminProjectListItem>>>(() => {
    return `/admin/projects?page=${this.page()}&pageSize=${this.pageSize()}`;
  });

  protected readonly projects = computed(() =>
    this.projectsResource.hasValue() ? this.projectsResource.value().data.items : []
  );

  protected readonly total = computed(() =>
    this.projectsResource.hasValue() ? this.projectsResource.value().data.total : 0
  );

  protected changePage(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('fr-CD', { dateStyle: 'medium' }).format(new Date(value));
  }

  protected statusLabel(value: string): string {
    return humanizeToken(value);
  }

  protected exportAllSubmissions(): void {
    if (this.isExporting()) return;
    this.isExporting.set(true);
    this.exportError.set('');

    this.http.get('/admin/innovators/export.xlsx', { responseType: 'blob' }).subscribe({
      next: (file) => {
        const url = URL.createObjectURL(file);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'innovateurs-fif.xlsx';
        link.click();
        URL.revokeObjectURL(url);
        this.isExporting.set(false);
      },
      error: () => {
        this.exportError.set('Export impossible. Vérifiez votre connexion et vos droits administrateur, puis réessayez.');
        this.isExporting.set(false);
      }
    });
  }
}
