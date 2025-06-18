import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { TableBox } from '../../share/utils/tableBox.util';
import { ToolUtil } from '../../share/utils/tool-util';
import { OssService } from './oss.service';
import { FileItem } from './oss.type';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTableModule } from 'ng-zorro-antd/table';
import { finalize } from 'rxjs';
import { NzImageModule } from 'ng-zorro-antd/image';
import { NzButtonModule } from 'ng-zorro-antd/button';
@Component({
  template: ` <nz-table
    #basicTable
    nzSize="middle"
    [nzData]="tableData.records"
    nzShowSizeChanger
    [nzTotal]="tableData.total"
    [(nzPageSize)]="tableData.pageSize"
    [(nzPageIndex)]="tableData.pageNum"
    [nzShowTotal]="totalTemplate"
    [nzFrontPagination]="false"
    [nzShowQuickJumper]="false"
    [nzLoading]="locks.get('search')"
    [nzScroll]="{ x: '1000px', y: '600px' }"
    (nzPageIndexChange)="tableData.pageNumberChange($event)"
    (nzPageSizeChange)="tableData.pageSizeChange($event)"
  >
    <ng-template #totalTemplate let-total>共 {{ tableData.total }} 条数据，共 {{ tableData.pages }} 页</ng-template>
    <thead>
      <tr>
        <th>文件名</th>
        <th>文件</th>
        <th nzWidth="100px" nzRight>操作</th>
      </tr>
    </thead>
    <tbody>
      @for (data of basicTable.data; track data.url) {
        <tr>
          <td>{{ data.name || '-' }}</td>
          <td>
            {{ data.url }}
            @if (data.url) {
              <img nz-image width="25px" height="25px" [nzSrc]="data.url" alt="" />
            } @else {
              -
            }
          </td>
          <td nzRight>
            <button nz-button nzType="link" nzDanger>删除</button>
          </td>
        </tr>
      }
    </tbody>
  </nz-table>`,
  providers: [ToolUtil, OssService],
  imports: [NzTableModule, NzImageModule, NzButtonModule],
})
export class OssListComponent implements OnInit {
  private ossService = inject(OssService);
  private toolUtil = inject(ToolUtil);
  private message = inject(NzMessageService);
  private cdr = inject(ChangeDetectorRef);

  tableData = new TableBox<FileItem>(() => this.search());
  locks = this.toolUtil.createLock();

  search() {
    if (this.locks.get('search')) return;
    this.locks.reverse('search');

    this.ossService
      .getList({
        pageNum: this.tableData.pageNum,
        pageSize: this.tableData.pageSize,
      })
      .pipe(
        finalize(() => {
          this.locks.reverse('search');
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res) => {
          this.tableData.setValue(res);
        },
        error: (err: string) => this.message.error(err),
      });
  }

  ngOnInit(): void {
    this.search();
  }
}
